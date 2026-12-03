package fl.ik
{
   import flash.display.*;
   import flash.events.*;
   import flash.geom.Point;
   import flash.net.*;
   
   public class IKArmature
   {
      
      private var m_treeName:String;
      
      private var m_nodeArray:Array = new Array();
      
      private var m_rootNode:IKNode = null;
      
      private var m_container:DisplayObjectContainer;
      
      public function IKArmature(param1:String)
      {
         super();
         this.m_treeName = param1;
         IKUtils.print("created IKArmature, name: " + this.m_treeName);
      }
      
      internal function getRootBone() : IKBone
      {
         if(this.m_rootNode == null)
         {
            IKUtils.ASSERT(false,"IK Tree has no root node");
            return null;
         }
         var _loc1_:IKSubTree = this.m_rootNode.getSubTree();
         if(_loc1_ == null)
         {
            IKUtils.ASSERT(false,"IKArmature root node has no subTree");
            return null;
         }
         var _loc2_:IKJoint = _loc1_.getRootJoint();
         if(_loc2_ == null)
         {
            IKUtils.ASSERT(false,"Sub tree has no root node");
            return null;
         }
         return _loc2_.getBone();
      }
      
      internal function getRootJoint() : IKJoint
      {
         var _loc2_:IKSubTree = null;
         var _loc1_:IKJoint = null;
         if(this.m_rootNode != null)
         {
            _loc2_ = this.m_rootNode.getSubTree();
            if(_loc2_ != null)
            {
               _loc1_ = _loc2_.getRootJoint();
            }
         }
         return _loc1_;
      }
      
      public function get rootJoint() : IKJoint
      {
         return this.getRootJoint();
      }
      
      internal function getRootNode() : IKNode
      {
         return this.m_rootNode;
      }
      
      public function getBoneByName(param1:String) : IKBone
      {
         var searchFunc:Function;
         var foundBone:IKBone = null;
         var bridgeNode:IKNode = null;
         var subTree:IKSubTree = null;
         var targetName:String = param1;
         var nNodes:* = this.m_nodeArray.length;
         foundBone = null;
         var i:* = 0;
         while(i < nNodes)
         {
            bridgeNode = this.m_nodeArray[i];
            subTree = bridgeNode.getSubTree();
            if(subTree != null)
            {
               searchFunc = function(param1:IKJoint):*
               {
                  if(foundBone != null)
                  {
                     return;
                  }
                  var _loc2_:* = param1.getBone();
                  if(_loc2_ != null)
                  {
                     if(_loc2_.getName() == targetName)
                     {
                        foundBone = _loc2_;
                     }
                  }
               };
               subTree.enumNodes(searchFunc);
            }
            if(foundBone != null)
            {
               break;
            }
            i++;
         }
         return foundBone;
      }
      
      internal function getName() : String
      {
         return this.m_treeName;
      }
      
      public function get name() : String
      {
         return this.getName();
      }
      
      public function get springsEnabled() : Boolean
      {
         var _loc2_:IKNode = null;
         var _loc3_:IKSubTree = null;
         var _loc1_:Boolean = false;
         if(this.m_nodeArray.length >= 1)
         {
            _loc2_ = this.m_nodeArray[0];
            _loc3_ = _loc2_.getSubTree();
            if(_loc3_ != null)
            {
               _loc1_ = _loc3_.getSpringsEnabled();
            }
         }
         return _loc1_;
      }
      
      public function set springsEnabled(param1:Boolean) : void
      {
         var _loc2_:IKNode = null;
         var _loc3_:IKSubTree = null;
         if(this.m_nodeArray.length >= 1)
         {
            _loc2_ = this.m_nodeArray[0];
            _loc3_ = _loc2_.getSubTree();
            if(_loc3_ != null)
            {
               _loc3_.setSpringsEnabled(param1);
            }
         }
      }
      
      internal function addNode(param1:IKNode) : *
      {
         this.m_nodeArray.push(param1);
         IKUtils.print("adding node to IK Tree, nNodes: " + this.m_nodeArray.length);
      }
      
      internal function loadXML(param1:XML) : *
      {
         var bridgeNode:XML = null;
         var ikNode:* = undefined;
         var ok:Boolean = false;
         var xmlTree:XML = param1;
         IKUtils.print("IKArmature::loadxml");
         IKUtils.incTraceIndent();
         try
         {
            for each(bridgeNode in xmlTree.elements())
            {
               ikNode = new IKNode();
               try
               {
                  ok = Boolean(ikNode.loadXML(bridgeNode));
                  if(ok)
                  {
                     this.addNode(ikNode);
                  }
               }
               catch(e:Error)
               {
                  ikNode = null;
                  trace("exception in IKManager::loadXML, " + e);
               }
            }
            this.setRootNode();
         }
         catch(e:Error)
         {
            IKUtils.error("IKArmature::loadXML, " + e.message);
         }
      }
      
      private function setRootNode() : *
      {
         var _loc3_:IKNode = null;
         var _loc4_:Boolean = false;
         var _loc5_:* = undefined;
         var _loc6_:* = undefined;
         var _loc7_:* = undefined;
         var _loc8_:* = undefined;
         var _loc9_:IKNode = null;
         var _loc1_:* = this.m_nodeArray.length;
         var _loc2_:* = 0;
         while(_loc2_ < _loc1_)
         {
            _loc3_ = this.m_nodeArray[_loc2_];
            _loc4_ = false;
            _loc5_ = 0;
            while(_loc5_ < _loc1_)
            {
               if(_loc5_ != _loc2_)
               {
                  _loc6_ = this.m_nodeArray[_loc5_];
                  _loc7_ = _loc6_.numLinks();
                  _loc8_ = 0;
                  while(_loc8_ < _loc7_)
                  {
                     _loc9_ = _loc6_.getLink(_loc8_).getTailNode();
                     if(_loc9_ == _loc3_)
                     {
                        _loc4_ = true;
                        break;
                     }
                     _loc8_++;
                  }
               }
               _loc5_++;
            }
            if(!_loc4_)
            {
               this.m_rootNode = _loc3_;
               return;
            }
            _loc2_++;
         }
         IKUtils.ASSERT(false,"Could not find root node");
      }
      
      public function registerElements(param1:DisplayObjectContainer) : *
      {
         var _loc3_:IKNode = null;
         this.m_container = param1;
         var _loc2_:int = 0;
         while(_loc2_ < this.m_nodeArray.length)
         {
            _loc3_ = this.m_nodeArray[_loc2_];
            _loc3_.attachElements(param1);
            _loc2_++;
         }
      }
      
      public function get container() : DisplayObjectContainer
      {
         return this.m_container;
      }
      
      public function findJointForInstance(param1:Object, param2:Point) : IKJoint
      {
         var _loc4_:IKNode = null;
         var _loc5_:IKSubTree = null;
         var _loc6_:IKJoint = null;
         var _loc3_:int = 0;
         while(_loc3_ < this.m_nodeArray.length)
         {
            _loc4_ = this.m_nodeArray[_loc3_];
            _loc5_ = _loc4_.getSubTree();
            if(_loc5_ != null)
            {
               _loc6_ = _loc5_.findJointForInstance(param1,param2);
               if(_loc6_ != null)
               {
                  return _loc6_;
               }
            }
            _loc3_++;
         }
         return null;
      }
      
      internal function print() : void
      {
         var _loc2_:IKNode = null;
         var _loc3_:IKSubTree = null;
         var _loc1_:int = 0;
         while(_loc1_ < this.m_nodeArray.length)
         {
            _loc2_ = this.m_nodeArray[_loc1_];
            _loc3_ = _loc2_.getSubTree();
            if(_loc3_ != null)
            {
               _loc3_.print();
            }
            _loc1_++;
         }
      }
   }
}

