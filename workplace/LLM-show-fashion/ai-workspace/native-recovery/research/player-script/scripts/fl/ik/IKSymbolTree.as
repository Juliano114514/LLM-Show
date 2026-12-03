package fl.ik
{
   import flash.display.*;
   import flash.events.*;
   import flash.geom.Point;
   import flash.net.*;
   
   public class IKSymbolTree extends IKSubTree
   {
      
      public function IKSymbolTree(param1:String)
      {
         super();
         setName(param1);
         IKUtils.print("created IKSymbolTree, name: " + param1);
      }
      
      override public function getType() : String
      {
         return "symbol";
      }
      
      override public function findJointForInstance(param1:Object, param2:Point = null) : IKJoint
      {
         var _loc3_:IKJoint = null;
         var _loc4_:IKJoint = getRootJoint();
         if(_loc4_ != null)
         {
            _loc3_ = _loc4_.findJointForInstance(param1,param2);
         }
         return _loc3_;
      }
      
      public function loadXML(param1:XMLList) : *
      {
         var length:*;
         var nElts:*;
         var str:String;
         var springsEnabled:Boolean;
         var childNodeList:XMLList;
         var childNodeName:String;
         var rootCount:int = 0;
         var childNode:XML = null;
         var root:IKSymbolNode = null;
         var name:String = null;
         var symbolTreeNode:XMLList = param1;
         IKUtils.print("IKSymbolTree::loadXML, name: " + symbolTreeNode.name());
         length = symbolTreeNode.length();
         nElts = symbolTreeNode.elements().length();
         IKUtils.print("IKSymbolTree::loadXML, length: " + length + ", nElts: " + nElts);
         str = symbolTreeNode.attribute("springsEnabled");
         str = str.toLowerCase();
         springsEnabled = str == "true" ? true : false;
         setSpringsEnabled(springsEnabled);
         childNodeList = symbolTreeNode.child("symbolNode");
         childNodeName = childNodeList.attribute("instanceName");
         IKUtils.print("child node: " + childNodeName);
         IKUtils.incTraceIndent();
         try
         {
            rootCount = 0;
            for each(childNode in symbolTreeNode.elements())
            {
               root = new IKSymbolNode(childNodeName);
               name = childNode.name();
               if(name == "symbolNode")
               {
                  IKUtils.ASSERT(rootCount == 0,"multiple roots in symbolTree");
                  rootCount++;
                  if(rootCount == 1)
                  {
                     root.loadXML(childNode);
                     setRootNode(root);
                  }
               }
            }
         }
         catch(e:Error)
         {
            IKUtils.error("IKSymbolTree::loadXML, " + e.message);
            setRootNode(null);
         }
         IKUtils.decTraceIndent();
      }
      
      override public function attachElements(param1:DisplayObjectContainer) : *
      {
         var _loc2_:IKSymbolNode = null;
         if(getRootJoint() != null)
         {
            _loc2_ = IKSymbolNode(getRootJoint());
            _loc2_.attachElements(param1);
            _loc2_.computeLocalMatrices();
         }
      }
      
      override public function draw() : void
      {
      }
   }
}

