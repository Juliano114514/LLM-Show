package fl.ik
{
   import flash.display.*;
   import flash.events.*;
   import flash.geom.Matrix;
   import flash.geom.Point;
   import flash.net.*;
   
   public class IKSymbolNode extends IKJoint
   {
      
      private var m_instance:DisplayObject;
      
      public function IKSymbolNode(param1:String)
      {
         super();
         setName(param1);
         IKUtils.print("created IKSymbolNode, name: " + getName());
      }
      
      override public function getInstance() : DisplayObject
      {
         return this.m_instance;
      }
      
      override internal function setInstance(param1:DisplayObject) : void
      {
         this.m_instance = param1;
      }
      
      public function loadXML(param1:XML) : *
      {
         var length:* = undefined;
         var nElts:* = undefined;
         var boneName:String = null;
         var tpx:Number = NaN;
         var tpy:Number = NaN;
         var childXMLNode:XML = null;
         var bone:IKBone = null;
         var name:String = null;
         var childNode:IKSymbolNode = null;
         var childNodeName:String = null;
         var xmlNode:XML = param1;
         try
         {
            length = xmlNode.length();
            nElts = xmlNode.elements().length();
            IKUtils.print("IKSymbolNode::loadXML, length: " + length + ", nElts: " + nElts);
            boneName = xmlNode[0].attribute("ikBoneName");
            IKUtils.print("boneName: " + boneName);
            if(boneName.length > 0)
            {
               bone = getBone();
               bone.setName(boneName);
            }
            tpx = Number(xmlNode[0].attribute("xformPtX"));
            tpy = Number(xmlNode[0].attribute("xformPtY"));
            m_transformPt = new Point(tpx,tpy);
            IKUtils.print("transform pt: " + tpx + ", " + tpy);
            subLoadXML(xmlNode);
            for each(childXMLNode in xmlNode.elements())
            {
               name = childXMLNode.name();
               if(name == "symbolNode")
               {
                  childNode = null;
                  IKUtils.incTraceIndent();
                  try
                  {
                     childNodeName = childXMLNode.attribute("instanceName");
                     IKUtils.print("child node name: " + childNodeName);
                     childNode = new IKSymbolNode(childNodeName);
                     childNode.setParent(this);
                     childNode.loadXML(childXMLNode);
                  }
                  catch(e:Error)
                  {
                     childNode = null;
                     IKUtils.error("error in IKSymbolNode::loadXML, " + e.message);
                  }
                  IKUtils.decTraceIndent();
               }
               if(childNode != null)
               {
                  addChild(childNode);
               }
            }
         }
         catch(e2:Error)
         {
            IKUtils.error("error(2) in IKSymbolNode::loadXML, " + e2.message);
         }
      }
      
      public function attachElements(param1:DisplayObjectContainer) : *
      {
         var nChildren:*;
         var i:*;
         var elt:DisplayObject = null;
         var child:* = undefined;
         var stage:DisplayObjectContainer = param1;
         if(stage is Stage)
         {
            elt = findElementWithName(stage,getName());
         }
         else
         {
            elt = stage.getChildByName(getName());
            if(elt == null)
            {
               try
               {
                  elt = stage[getName()];
               }
               catch(e:*)
               {
                  elt = null;
               }
            }
         }
         if(elt != null)
         {
            this.m_instance = elt;
         }
         nChildren = childCount();
         i = 0;
         while(i < nChildren)
         {
            child = getChildAt(i);
            child.attachElements(stage);
            i++;
         }
      }
      
      override internal function getWorldMatrix() : Matrix
      {
         var _loc1_:Matrix = null;
         if(this.m_instance != null && this.m_instance.transform.matrix != null)
         {
            _loc1_ = this.m_instance.transform.matrix.clone();
         }
         else
         {
            _loc1_ = new Matrix();
            _loc1_.identity();
         }
         return _loc1_;
      }
      
      override internal function setWorldMatrix(param1:Matrix) : void
      {
         if(this.m_instance != null)
         {
            this.m_instance.transform.matrix = param1.clone();
         }
      }
      
      override internal function findJointForInstance(param1:Object, param2:Point = null) : IKJoint
      {
         var _loc5_:IKJoint = null;
         var _loc6_:IKJoint = null;
         if(this.m_instance == param1)
         {
            return this;
         }
         var _loc3_:int = childCount();
         var _loc4_:int = 0;
         while(_loc4_ < _loc3_)
         {
            _loc5_ = getChildAt(_loc4_);
            _loc6_ = _loc5_.findJointForInstance(param1,param2);
            if(_loc6_ != null)
            {
               return _loc6_;
            }
            _loc4_++;
         }
         return null;
      }
      
      override internal function getPos() : Point
      {
         var _loc1_:* = m_transformPt.clone();
         if(this.m_instance == null)
         {
            return _loc1_;
         }
         var _loc2_:Matrix = this.m_instance.transform.matrix;
         if(_loc2_ != null)
         {
            _loc1_ = _loc2_.transformPoint(_loc1_);
         }
         return _loc1_;
      }
      
      override internal function getID() : int
      {
         return -1;
      }
   }
}

